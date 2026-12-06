import { getNameInitial, getNamePinyin } from "@/lib/pinyin";
import { getLocalDb } from "@/lib/db/local";
import { getSessionUser, requireUser } from "@/lib/auth";
import type {
  BackupPayload,
  Entry,
  EntryInput,
  Ledger,
  LedgerInput,
} from "@/types";

export { getSessionUser };

export async function fetchLedgers(userId: string): Promise<Ledger[]> {
  const list = await getLocalDb().ledgers.where("user_id").equals(userId).toArray();
  return list.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function fetchEntries(userId: string): Promise<Entry[]> {
  const list = await getLocalDb().entries.where("user_id").equals(userId).toArray();
  return list
    .map((e) => ({
      ...e,
      amount: Number(e.amount),
      return_amount:
        e.return_amount === null || e.return_amount === undefined
          ? null
          : Number(e.return_amount),
    }))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function createLedger(
  userId: string,
  input: LedgerInput
): Promise<Ledger> {
  await requireUser();
  const now = new Date().toISOString();
  const ledger: Ledger = {
    id: crypto.randomUUID(),
    user_id: userId,
    name: input.name.trim(),
    type_tag: input.type_tag,
    color: input.color,
    created_at: now,
    updated_at: now,
  };
  await getLocalDb().ledgers.add(ledger);
  return ledger;
}

export async function updateLedger(id: string, input: LedgerInput): Promise<void> {
  await requireUser();
  const db = getLocalDb();
  const existing = await db.ledgers.get(id);
  if (!existing) throw new Error("礼金本不存在");
  await db.ledgers.put({
    ...existing,
    name: input.name.trim(),
    type_tag: input.type_tag,
    color: input.color,
    updated_at: new Date().toISOString(),
  });
}

export async function deleteLedger(id: string): Promise<void> {
  await requireUser();
  const db = getLocalDb();
  await db.transaction("rw", db.ledgers, db.entries, async () => {
    await db.ledgers.delete(id);
    await db.entries.where("ledger_id").equals(id).delete();
  });
}

function buildEntry(
  userId: string,
  ledgerId: string,
  input: EntryInput,
  id?: string,
  createdAt?: string
): Entry {
  const now = new Date().toISOString();
  return {
    id: id || crypto.randomUUID(),
    ledger_id: ledgerId,
    user_id: userId,
    person_name: input.person_name.trim(),
    amount: Number(input.amount) || 0,
    relation: input.relation || "其他",
    note: input.note || "",
    entry_date: input.entry_date,
    gift_returned: Boolean(input.gift_returned),
    return_amount: input.gift_returned ? input.return_amount : null,
    return_note: input.return_note || "",
    name_pinyin: getNamePinyin(input.person_name),
    name_initial: getNameInitial(input.person_name),
    created_at: createdAt || now,
    updated_at: now,
  };
}

export async function createEntry(
  userId: string,
  ledgerId: string,
  input: EntryInput
): Promise<Entry> {
  await requireUser();
  const entry = buildEntry(userId, ledgerId, input);
  await getLocalDb().entries.add(entry);
  const ledger = await getLocalDb().ledgers.get(ledgerId);
  if (ledger) {
    await getLocalDb().ledgers.update(ledgerId, {
      updated_at: new Date().toISOString(),
    });
  }
  return entry;
}

export async function updateEntry(
  id: string,
  userId: string,
  ledgerId: string,
  input: EntryInput
): Promise<void> {
  await requireUser();
  const db = getLocalDb();
  const existing = await db.entries.get(id);
  if (!existing) throw new Error("记录不存在");
  const entry = buildEntry(userId, ledgerId, input, id, existing.created_at);
  await db.entries.put(entry);
  await db.ledgers.update(ledgerId, { updated_at: new Date().toISOString() });
}

export async function deleteEntry(id: string): Promise<void> {
  await requireUser();
  await getLocalDb().entries.delete(id);
}

export async function buildBackup(userId: string): Promise<BackupPayload> {
  const [ledgers, entries] = await Promise.all([
    fetchLedgers(userId),
    fetchEntries(userId),
  ]);
  return {
    version: 1,
    exported_at: new Date().toISOString(),
    ledgers,
    entries,
  };
}

export async function restoreBackup(
  userId: string,
  payload: BackupPayload
): Promise<void> {
  if (payload.version !== 1) throw new Error("不支持的备份版本");
  await requireUser();
  const db = getLocalDb();
  const ledgers = payload.ledgers.map((l) => ({ ...l, user_id: userId }));
  const entries = payload.entries.map((e) => ({
    ...e,
    user_id: userId,
    amount: Number(e.amount),
    return_amount:
      e.return_amount === null || e.return_amount === undefined
        ? null
        : Number(e.return_amount),
  }));

  await db.transaction("rw", db.ledgers, db.entries, async () => {
    await db.entries.where("user_id").equals(userId).delete();
    await db.ledgers.where("user_id").equals(userId).delete();
    if (ledgers.length) await db.ledgers.bulkAdd(ledgers);
    if (entries.length) await db.entries.bulkAdd(entries);
  });
}
