import { getNamePinyin } from "@/lib/pinyin";
import type { Entry, Stats } from "@/types";

export function formatMoney(amount: number | null | undefined): string {
  const n = Number(amount ?? 0);
  return `¥${n.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function todayISODate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function computeStats(entries: Entry[]): Stats {
  let totalAmount = 0;
  let returnedCount = 0;
  let returnedAmount = 0;
  let pendingCount = 0;
  let pendingAmount = 0;

  for (const e of entries) {
    const amount = Number(e.amount) || 0;
    totalAmount += amount;
    if (e.gift_returned) {
      returnedCount += 1;
      returnedAmount += amount;
    } else {
      pendingCount += 1;
      pendingAmount += amount;
    }
  }

  return {
    totalAmount,
    totalCount: entries.length,
    returnedCount,
    returnedAmount,
    pendingCount,
    pendingAmount,
  };
}

export function groupEntriesByInitial(entries: Entry[]): Record<string, Entry[]> {
  const groups: Record<string, Entry[]> = {};
  const sorted = [...entries].sort((a, b) => {
    const ia = a.name_initial || "#";
    const ib = b.name_initial || "#";
    if (ia === "#" && ib !== "#") return 1;
    if (ib === "#" && ia !== "#") return -1;
    if (ia !== ib) return ia.localeCompare(ib);
    return (a.name_pinyin || a.person_name).localeCompare(
      b.name_pinyin || b.person_name,
      "zh"
    );
  });

  for (const e of sorted) {
    const key = e.name_initial || "#";
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  }
  return groups;
}

/** 姓名模糊匹配：支持汉字子串、全拼、去空格拼音、首字母（如 zs） */
export function fuzzyMatchName(
  name: string,
  query: string,
  namePinyin?: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (name.toLowerCase().includes(q)) return true;

  const pySource = (namePinyin || "").trim() || getNamePinyin(name);
  if (!pySource) return false;

  const py = pySource.toLowerCase().trim();
  const pyCompact = py.replace(/\s+/g, "");
  const qCompact = q.replace(/\s+/g, "");
  if (py.includes(q) || pyCompact.includes(qCompact)) return true;

  const initials = py
    .split(/\s+/)
    .map((part) => part[0] || "")
    .join("");
  return initials.includes(qCompact);
}
