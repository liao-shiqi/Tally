export default function OfflinePage() {
  return (
    <main className="app-shell flex min-h-screen items-center">
      <div className="card mx-auto w-full max-w-md p-6 text-center">
        <h1 className="mt-0 mb-2 text-xl font-semibold">当前处于离线状态</h1>
        <p className="muted mb-0 text-sm">
          请恢复网络后刷新。若你已登录过，本地已缓存的页面与礼金数据仍可能可用。
        </p>
      </div>
    </main>
  );
}
