"use client";

import { useCallback, useEffect, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { ExcelImportPanel } from "@/components/ExcelImportPanel";
import { ImportGuide } from "@/components/ImportGuide";
import { EmptyState, PageHeader } from "@/components/ui";
import { fetchEntries, fetchLedgers, getSessionUser } from "@/lib/api";
import type { Entry, Ledger } from "@/types";

export default function ImportPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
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
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <main className="app-shell">
      <AppNav />
      <PageHeader
        title="Excel 模板与导入"
        subtitle="先下载模板填写并导入，下方可查看字段说明与模板样式"
      />

      {loading ? (
        <EmptyState text="加载中…" />
      ) : userId ? (
        <>
          <h2 className="mb-3 mt-0 text-lg font-semibold">开始导入</h2>
          <ExcelImportPanel
            userId={userId}
            ledgers={ledgers}
            entries={entries}
            onDone={() => void reload()}
          />
        </>
      ) : null}

      <div className="mt-6">
        <ImportGuide />
      </div>
    </main>
  );
}
