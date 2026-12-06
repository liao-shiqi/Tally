"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallHint() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [isIOS, setIsIOS] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS Safari
      ("standalone" in navigator &&
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    setStandalone(isStandalone);

    const ua = window.navigator.userAgent;
    setIsIOS(/iPhone|iPad|iPod/i.test(ua));

    if (localStorage.getItem("tally_hide_install_hint") === "1") {
      setDismissed(true);
    }

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    return () => window.removeEventListener("beforeinstallprompt", onBip);
  }, []);

  if (standalone || dismissed) return null;

  async function handleInstall() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  }

  function hide() {
    localStorage.setItem("tally_hide_install_hint", "1");
    setDismissed(true);
  }

  return (
    <div className="card mb-4 border-[var(--accent)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <strong>安装到手机主屏幕</strong>
          {isIOS ? (
            <p className="muted mt-1 mb-0 text-sm">
              iPhone：用 Safari 打开本站 → 点底部分享 →「添加到主屏幕」。
            </p>
          ) : deferred ? (
            <p className="muted mt-1 mb-0 text-sm">
              安装后可像 App 一样从桌面打开，数据仍保存在本机。
            </p>
          ) : (
            <p className="muted mt-1 mb-0 text-sm">
              安卓 Chrome：菜单 →「安装应用」或「添加到主屏幕」。部署到 HTTPS
              公网后安装提示会更稳定。
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {deferred ? (
            <button type="button" className="btn btn-primary" onClick={handleInstall}>
              安装
            </button>
          ) : null}
          <button type="button" className="btn btn-ghost" onClick={hide}>
            不再提示
          </button>
        </div>
      </div>
    </div>
  );
}
