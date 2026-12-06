"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { PageHeader } from "@/components/ui";
import { changePassword, getSessionUser, logoutUser } from "@/lib/auth";
import {
  buildBackup,
  clearAllLedgersAndEntries,
  fetchEntries,
  fetchLedgers,
  restoreBackup,
} from "@/lib/api";
import { downloadJsonBackup } from "@/lib/export";
import type { BackupPayload, Entry, Ledger } from "@/types";

export default function SettingsPage() {
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [syncMsg, setSyncMsg] = useState("");
  const [clearMsg, setClearMsg] = useState("");
  const [clearing, setClearing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadUser = useCallback(async () => {
    const user = getSessionUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    setUserId(user.id);
    setUsername(user.username);
    const [ls, es] = await Promise.all([
      fetchLedgers(user.id),
      fetchEntries(user.id),
    ]);
    setLedgers(ls);
    setEntries(es);
  }, []);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!userId) return;
    if (newPassword.length < 6) {
      setError("新密码至少 6 位");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("两次新密码不一致");
      return;
    }
    try {
      await changePassword(userId, password, newPassword);
      setMessage("密码已修改");
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "修改失败");
    }
  }

  async function handleBackup() {
    if (!userId) return;
    const payload = await buildBackup(userId);
    downloadJsonBackup(payload, `tally-backup-${Date.now()}.json`);
    setSyncMsg("备份已下载到本地文件");
  }

  async function handleRestore(file: File) {
    if (!userId) return;
    if (
      !window.confirm(
        "恢复将用备份全量替换当前账号下的礼金本与账目，此操作不可撤销。确定继续？"
      )
    ) {
      return;
    }
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      await restoreBackup(userId, payload);
      setSyncMsg("恢复成功，请返回首页查看");
    } catch (err) {
      setError(err instanceof Error ? err.message : "恢复失败");
    }
  }

  function handleLogout() {
    logoutUser();
    window.location.href = "/login";
  }

  async function handleClearAll() {
    if (!userId) return;
    setClearMsg("");
    const ok = window.confirm(
      "确定要清除当前账号下的全部礼金本和账目吗？\n\n删除后无法恢复，请确认已备份。"
    );
    if (!ok) return;
    const okAgain = window.confirm(
      "再次确认：将永久删除全部账目数据，且无法恢复。是否继续？"
    );
    if (!okAgain) return;

    setClearing(true);
    try {
      await clearAllLedgersAndEntries(userId);
      setLedgers([]);
      setEntries([]);
      setClearMsg("已清除全部礼金本与账目");
    } catch (err) {
      setClearMsg(err instanceof Error ? err.message : "清除失败");
    } finally {
      setClearing(false);
    }
  }

  return (
    <main className="app-shell">
      <AppNav />
      <PageHeader title="设置" subtitle="账号安全与本地备份" />

      <section className="card mb-4 p-5">
        <h2 className="mt-0 text-lg">账号</h2>
        <p className="muted text-sm">当前用户：{username || "—"}</p>
        <p className="muted text-sm">
          数据保存在本机浏览器 IndexedDB。清理浏览器数据会导致丢失，请定期备份。
        </p>
        <form className="mt-4 flex flex-col gap-3" onSubmit={handleChangePassword}>
          <div className="field">
            <label htmlFor="current-password">当前密码</label>
            <input
              id="current-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="new-password">新密码</label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="confirm-password">确认新密码</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {error ? <p className="m-0 text-sm text-[var(--danger)]">{error}</p> : null}
          {message ? <p className="m-0 text-sm text-[var(--ok)]">{message}</p> : null}
          <button type="submit" className="btn btn-primary self-start">
            修改密码
          </button>
        </form>
      </section>

      <section className="card mb-4 p-5">
        <h2 className="mt-0 text-lg">备份与恢复</h2>
        <p className="muted text-sm">
          导出 JSON 备份到电脑；换浏览器或清缓存后可用备份恢复。
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost" onClick={handleBackup}>
            下载 JSON 备份
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => fileRef.current?.click()}
          >
            从备份恢复
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleRestore(file);
              e.target.value = "";
            }}
          />
        </div>
        {syncMsg ? <p className="mt-3 mb-0 text-sm text-[var(--ok)]">{syncMsg}</p> : null}
      </section>

      <section className="card mb-4 p-5">
        <h2 className="mt-0 text-lg">危险操作</h2>
        <p className="muted text-sm">
          一键清除当前账号下的全部礼金本与账目。删除后无法恢复，建议先下载备份。
        </p>
        <button
          type="button"
          className="btn btn-danger mt-4"
          disabled={clearing || (ledgers.length === 0 && entries.length === 0)}
          onClick={() => void handleClearAll()}
        >
          {clearing ? "清除中…" : "一键清除全部账目"}
        </button>
        {clearMsg ? (
          <p
            className={`mt-3 mb-0 text-sm ${
              clearMsg.includes("已清除")
                ? "text-[var(--ok)]"
                : "text-[var(--danger)]"
            }`}
          >
            {clearMsg}
          </p>
        ) : null}
      </section>

      <button type="button" className="btn btn-danger" onClick={handleLogout}>
        退出登录
      </button>
    </main>
  );
}
