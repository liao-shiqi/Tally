"use client";

import { useState } from "react";
import { LEDGER_COLORS, LEDGER_TYPES, type Ledger, type LedgerInput } from "@/types";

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
    setError("");
    await onSubmit({ name: name.trim(), type_tag: typeTag, color });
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
        <label>封面颜色</label>
        <div className="flex flex-wrap gap-2">
          {LEDGER_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="h-8 w-8 rounded-full border-2"
              style={{
                background: c,
                borderColor: color === c ? "#1c1914" : "transparent",
              }}
              onClick={() => setColor(c)}
              aria-label={c}
            />
          ))}
        </div>
      </div>
      {error ? <p className="m-0 text-sm text-[var(--danger)]">{error}</p> : null}
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "保存中…" : "保存"}
      </button>
    </form>
  );
}
