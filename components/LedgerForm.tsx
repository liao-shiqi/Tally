"use client";

import { useState } from "react";
import { LEDGER_COLORS, LEDGER_TYPES, type Ledger, type LedgerInput } from "@/types";

function parseHexColor(value: string): string | null {
  const raw = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const [, a, b, c] = raw;
    return `#${a}${a}${b}${b}${c}${c}`.toLowerCase();
  }
  return null;
}

/** 供 type=color 使用：非法值回退到默认色，避免控件报错 */
function normalizeHexColor(value: string) {
  return parseHexColor(value) || LEDGER_COLORS[0];
}

export function LedgerForm({
  initial,
  onSubmit,
  submitting,
}: {
  initial?: Partial<Ledger>;
  onSubmit: (input: LedgerInput) => Promise<void> | void;
  submitting?: boolean;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [typeTag, setTypeTag] = useState(initial?.type_tag || LEDGER_TYPES[0]);
  const [color, setColor] = useState(initial?.color || LEDGER_COLORS[0]);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("请填写礼金本名称");
      return;
    }
    const nextColor = parseHexColor(color);
    if (!nextColor) {
      setError("请用调色盘选择颜色，或填写如 #0d5c4d 的色值");
      return;
    }
    setError("");
    try {
      await onSubmit({ name: name.trim(), type_tag: typeTag, color: nextColor });
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="ledger-name">本名称</label>
        <input
          id="ledger-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：张三婚礼礼金本"
        />
      </div>
      <div className="field">
        <label htmlFor="ledger-type">类型标签</label>
        <select
          id="ledger-type"
          value={typeTag}
          onChange={(e) => setTypeTag(e.target.value)}
        >
          {LEDGER_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="ledger-color">封面颜色</label>
        <div
          className="mb-3 h-10 overflow-hidden rounded-xl border border-[var(--line)]"
          style={{
            background: `linear-gradient(135deg, ${normalizeHexColor(color)} 0%, color-mix(in srgb, ${normalizeHexColor(color)} 72%, #14201c) 100%)`,
          }}
          aria-hidden
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            id="ledger-color"
            type="color"
            value={normalizeHexColor(color)}
            onChange={(e) => setColor(e.target.value)}
            className="h-11 w-14 cursor-pointer rounded-lg border border-[var(--line)] bg-transparent p-1"
            title="打开调色盘"
          />
          <input
            type="text"
            value={color}
            onChange={(e) => setColor(e.target.value.trim())}
            placeholder="#0d5c4d"
            spellCheck={false}
            className="min-w-[7.5rem] flex-1"
            aria-label="颜色色值"
          />
          <span className="muted text-sm">点左侧色块打开调色盘</span>
        </div>
        <p className="muted mb-0 mt-2 text-xs">常用色可快速点选：</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {LEDGER_COLORS.map((c) => {
            const selected = normalizeHexColor(color) === c.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                className="h-7 w-7 rounded-full"
                style={{
                  background: c,
                  boxShadow: selected
                    ? `0 0 0 2px var(--bg-elevated), 0 0 0 3px ${c}`
                    : "0 1px 2px rgba(20, 32, 28, 0.16)",
                }}
                onClick={() => setColor(c)}
                aria-label={`常用色 ${c}`}
                aria-pressed={selected}
              />
            );
          })}
        </div>
      </div>
      {error ? <p className="m-0 text-sm text-[var(--danger)]">{error}</p> : null}
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "保存中…" : "保存"}
      </button>
    </form>
  );
}
