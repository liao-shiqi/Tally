"use client";

import { useState } from "react";
import { todayISODate } from "@/lib/format";
import {
  QUICK_AMOUNTS,
  RELATION_OPTIONS,
  type Entry,
  type EntryInput,
} from "@/types";

export function EntryForm({
  initial,
  onSubmit,
  submitting,
}: {
  initial?: Partial<Entry>;
  onSubmit: (input: EntryInput) => Promise<void> | void;
  submitting?: boolean;
}) {
  const [personName, setPersonName] = useState(initial?.person_name || "");
  const [amount, setAmount] = useState(
    initial?.amount != null ? String(initial.amount) : ""
  );
  const [relation, setRelation] = useState(initial?.relation || RELATION_OPTIONS[0]);
  const [note, setNote] = useState(initial?.note || "");
  const [entryDate, setEntryDate] = useState(
    initial?.entry_date || todayISODate()
  );
  const [giftReturned, setGiftReturned] = useState(
    Boolean(initial?.gift_returned)
  );
  const [returnAmount, setReturnAmount] = useState(
    initial?.return_amount != null ? String(initial.return_amount) : ""
  );
  const [returnNote, setReturnNote] = useState(initial?.return_note || "");
  const [error, setError] = useState("");

  // 导入等来源可能带自定义关系，需保留在下拉选项中，否则编辑时会丢值
  const relationOptions =
    relation && !(RELATION_OPTIONS as readonly string[]).includes(relation)
      ? [...RELATION_OPTIONS, relation]
      : [...RELATION_OPTIONS];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!personName.trim()) {
      setError("请填写姓名");
      return;
    }
    const amountNum = Number(amount);
    if (!amount || Number.isNaN(amountNum) || amountNum < 0) {
      setError("请填写有效金额");
      return;
    }
    setError("");
    try {
      await onSubmit({
        person_name: personName.trim(),
        amount: amountNum,
        relation,
        note,
        entry_date: entryDate,
        gift_returned: giftReturned,
        return_amount: giftReturned && returnAmount ? Number(returnAmount) : null,
        return_note: returnNote,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="person-name">姓名</label>
        <input
          id="person-name"
          value={personName}
          onChange={(e) => setPersonName(e.target.value)}
          placeholder="来宾姓名"
        />
      </div>
      <div className="field">
        <label htmlFor="amount">金额</label>
        <input
          id="amount"
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q}
              type="button"
              className="btn btn-ghost"
              onClick={() => setAmount(String(q))}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="relation">关系</label>
        <select
          id="relation"
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
        >
          {relationOptions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="note">备注</label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="可选备注"
        />
      </div>
      <div className="field">
        <label htmlFor="entry-date">日期</label>
        <input
          id="entry-date"
          type="date"
          value={entryDate}
          onChange={(e) => setEntryDate(e.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={giftReturned}
          onChange={(e) => setGiftReturned(e.target.checked)}
        />
        已回礼
      </label>
      {giftReturned ? (
        <>
          <div className="field">
            <label htmlFor="return-amount">回礼金额</label>
            <input
              id="return-amount"
              type="number"
              min="0"
              step="0.01"
              value={returnAmount}
              onChange={(e) => setReturnAmount(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="return-note">回礼备注</label>
            <input
              id="return-note"
              value={returnNote}
              onChange={(e) => setReturnNote(e.target.value)}
            />
          </div>
        </>
      ) : null}
      {error ? <p className="m-0 text-sm text-[var(--danger)]">{error}</p> : null}
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "保存中…" : "保存"}
      </button>
    </form>
  );
}
