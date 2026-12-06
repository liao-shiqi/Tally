"use client";

import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-header mb-4 flex flex-wrap items-start justify-between gap-2.5 sm:mb-5 sm:gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="page-title m-0 font-semibold tracking-tight">{title}</h1>
        {subtitle ? (
          <p className="muted mt-1 mb-0 text-sm leading-snug">{subtitle}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="page-header-actions flex w-full flex-wrap gap-2 sm:w-auto">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="m-0 text-lg font-semibold">{title}</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            关闭
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="card px-5 py-10 text-center">
      <p className="muted m-0">{text}</p>
    </div>
  );
}

export function StatCards({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="stat-grid mb-4">
      {items.map((item) => (
        <div key={item.label} className="card p-4">
          <div className="muted text-xs tracking-wide">{item.label}</div>
          <div className="mt-1.5 text-lg font-semibold leading-snug">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ColorDot({ color }: { color: string }) {
  return (
    <span
      className="inline-block h-3 w-3 rounded-full"
      style={{ background: color }}
      aria-hidden
    />
  );
}
