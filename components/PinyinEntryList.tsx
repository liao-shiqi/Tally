"use client";

import { formatMoney, groupEntriesByInitial } from "@/lib/format";
import type { Entry } from "@/types";

export function PinyinEntryList({
  entries,
  onEdit,
  onDelete,
  onToggleReturn,
}: {
  entries: Entry[];
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleReturn: (entry: Entry) => void;
}) {
  const groups = groupEntriesByInitial(entries);
  const keys = Object.keys(groups);

  if (!keys.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      {keys.map((letter) => (
        <section key={letter} className="card overflow-hidden">
          <div className="border-b border-[var(--line)] bg-[#f7f1e7] px-4 py-2 font-semibold">
            {letter}
          </div>
          <ul className="m-0 list-none p-0">
            {groups[letter].map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] px-4 py-3 last:border-b-0"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{entry.person_name}</strong>
                    <span className="chip">{entry.relation}</span>
                    {entry.gift_returned ? (
                      <span className="chip" style={{ background: "#dcfce7", color: "#166534" }}>
                        已回礼
                      </span>
                    ) : (
                      <span className="chip" style={{ background: "#fee2e2", color: "#b91c1c" }}>
                        未回礼
                      </span>
                    )}
                  </div>
                  <div className="muted mt-1 text-sm">
                    {formatMoney(Number(entry.amount))} · {entry.entry_date}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </div>
                </div>
                <div className="action-row flex w-full flex-wrap gap-2 sm:w-auto">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onToggleReturn(entry)}
                  >
                    {entry.gift_returned ? "标为未回" : "标为已回"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onEdit(entry)}
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => onDelete(entry)}
                  >
                    删除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
